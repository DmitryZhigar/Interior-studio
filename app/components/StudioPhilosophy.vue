<script setup lang="ts">
const { t } = useLocale()
</script>

<!-- Studio page only: compact philosophy card at the top of the final snap screen (Footer.vue).
     Same card treatment as the contacts form (bg-ink-800, 1px border, brass glow top-right).
     Root is a <section> on purpose — footer CSS targets its own <div> children by type. -->
<template>
  <section class="relative mt-4 overflow-hidden border border-[var(--border-color)] bg-ink-800">
    <div
      class="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brass/15 blur-[100px]"
      aria-hidden="true"
    />

    <div class="relative grid gap-5 px-7 py-[clamp(1.25rem,3.2vh,2.25rem)] sm:px-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end lg:gap-14">
      <div>
        <p class="eyebrow eyebrow--line mb-4">{{ t('studio.philosophy') }}</p>
        <blockquote class="studio-philosophy__quote font-display italic text-ivory">
          «{{ t('studio.body1') }}»
        </blockquote>
      </div>
      <div class="flex items-start gap-5">
        <span class="mt-3 h-px w-10 shrink-0 bg-brass" aria-hidden="true" />
        <p class="text-body text-ivory-muted">{{ t('studio.body2') }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.studio-philosophy__quote { font-size: clamp(1.35rem, 0.8rem + 1.05vw, 2rem); line-height: 1.2; }
</style>
