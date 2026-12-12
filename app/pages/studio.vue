<script setup lang="ts">
const { t } = useLocale()

// Same full-page scroll snapping as the home page (class is removed on leave).
useHead(() => ({ htmlAttrs: { class: 'snap-home' } }))

const principles = computed(() => [
  { title: t('studio.statementLine1'), text: t('ui.principle1') },
  { title: t('studio.statementLine2'), text: t('ui.principle2') },
  { title: t('studio.statementLine3'), text: t('ui.principle3') }
])

const heroSrc = '/images/studio-hero.webp'
const heroSrcset = '/images/studio-hero-960.webp 960w, /images/studio-hero.webp 1560w'
const parallaxRef = ref<HTMLElement | null>(null)
useHeroParallax(parallaxRef)
</script>

<!-- Studio page: screen 1 mirrors the home hero (photo + scrims, principles on the right),
     screen 2 = philosophy band + shared CTA + footer (Footer.vue + StudioPhilosophy.vue). -->
<template>
  <div>
    <!-- SCREEN 1 — hero-style: title, intro + three principles -->
    <section class="snap-block snap-block--studio relative isolate flex flex-col overflow-hidden">
      <div ref="parallaxRef" class="hero-parallax -z-10">
        <img
          :src="heroSrc"
          :srcset="heroSrcset"
          sizes="100vw"
          alt=""
          width="1560"
          height="1040"
          decoding="async"
          fetchpriority="high"
          class="studio-hero__img h-full w-full object-cover"
        >
        <!-- same scrims as the home hero -->
        <div class="absolute inset-0 bg-ink/5" />
        <div class="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />
        <div class="absolute inset-0 bg-gradient-to-r rtl:bg-gradient-to-l from-ink/75 via-ink/15 to-transparent" />
        <div class="absolute inset-0 bg-brass/[0.08] mix-blend-soft-light" />
        <!-- extra scrim on the right so the principles stay legible -->
        <div class="absolute inset-0 hidden bg-gradient-to-l rtl:bg-gradient-to-r from-ink/80 via-ink/20 to-transparent lg:block" />
      </div>

      <!-- same top offset as the projects page first screen (header + 1.5rem) -->
      <div class="shell relative flex flex-1 flex-col justify-start pb-10 pt-[calc(var(--header-h)+1.5rem)] sm:pb-14">
        <div class="grid items-end gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-16">
          <div v-reveal="{ stagger: true }" class="max-w-4xl">
            <p class="eyebrow eyebrow--line mb-8 text-ivory/80" data-reveal>{{ t('studio.eyebrow') }}</p>
            <h1 class="heading-display text-ivory" data-reveal>
              <span class="block">{{ t('studio.titleLine1') }} {{ t('studio.titleLine2') }}</span>
              <span class="block">{{ t('studio.titleLine3') }}</span>
            </h1>
            <p class="mt-8 max-w-xl text-lead text-ivory/80" data-reveal>{{ t('studio.intro') }}</p>
          </div>

          <!-- three principles, styled like the home hero caption card -->
          <ul v-reveal="{ stagger: true, delay: 0.2 }" class="space-y-6 border-s border-brass/50 ps-6">
            <li v-for="item in principles" :key="item.title" data-reveal>
              <h2 class="font-display text-h4 text-ivory">{{ item.title }}</h2>
              <p class="mt-1 text-body text-ivory/80">{{ item.text }}</p>
            </li>
          </ul>
        </div>
      </div>
    </section>

  </div>
</template>

<style scoped>
.studio-hero__img { animation: studio-zoom 2.4s cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes studio-zoom { from { transform: scale(1.12); } to { transform: scale(1); } }
@media (prefers-reduced-motion: reduce) { .studio-hero__img { animation: none; } }
</style>
