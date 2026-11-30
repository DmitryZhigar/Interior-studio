<script setup lang="ts">
const { t } = useLocale()
const photo = 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=2000&auto=format&fit=crop'
</script>

<!-- Studio page only: compact philosophy band shown at the top of the final snap screen (Footer.vue).
     Root is a <section> on purpose — footer CSS targets its own <div> children by type. -->
<template>
  <section class="studio-philosophy relative isolate mt-4 overflow-hidden border border-[var(--border-color)]">
    <img :src="photo" alt="" class="absolute inset-0 -z-10 h-full w-full object-cover">
    <div class="absolute inset-0 -z-10 bg-ink/70" />
    <div class="absolute inset-0 -z-10 bg-gradient-to-r from-ink/95 via-ink/60 to-ink/20" />

    <div class="grid gap-6 px-6 py-[clamp(1.75rem,5vh,3.75rem)] sm:px-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end lg:gap-14 lg:px-12">
      <div>
        <p class="eyebrow eyebrow--line mb-5 text-ivory/80">{{ t('studio.philosophy') }}</p>
        <blockquote class="studio-philosophy__quote font-display italic text-ivory">
          «{{ t('studio.body1') }}»
        </blockquote>
      </div>
      <div class="flex items-start gap-5">
        <span class="mt-3 h-px w-10 shrink-0 bg-brass" aria-hidden="true" />
        <p class="text-body text-ivory/80">{{ t('studio.body2') }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.studio-philosophy__quote { font-size: clamp(1.5rem, 0.9rem + 1.3vw, 2.4rem); line-height: 1.18; }
</style>
