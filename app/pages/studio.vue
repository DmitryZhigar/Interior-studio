<script setup lang="ts">
const { t } = useLocale()

// Same full-page scroll snapping as the home page (class is removed on leave).
useHead({ htmlAttrs: { class: 'snap-home' } })

const principles = computed(() => [
  { title: t('studio.statementLine1'), text: t('ui.principle1') },
  { title: t('studio.statementLine2'), text: t('ui.principle2') },
  { title: t('studio.statementLine3'), text: t('ui.principle3') }
])

const img = (id: string, w = 2000) => `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`
const heroImage = img('photo-1511818966892-d7d671e672a2')
const secondImage = img('photo-1505693416388-ac5ce068fe85')
</script>

<!-- Studio page: screen 1 mirrors the home hero (photo + scrims, principles on the right),
     screen 2 = philosophy over a photo, screen 3 = shared CTA + footer (Footer.vue). -->
<template>
  <div>
    <!-- SCREEN 1 — hero-style: title, intro, buttons + three principles -->
    <section class="snap-block snap-block--studio relative isolate flex flex-col overflow-hidden">
      <div class="absolute inset-0 -z-10">
        <img :src="heroImage" alt="" class="studio-hero__img h-full w-full object-cover">
        <!-- same scrims as the home hero -->
        <div class="absolute inset-0 bg-ink/5" />
        <div class="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />
        <div class="absolute inset-0 bg-gradient-to-r from-ink/75 via-ink/15 to-transparent" />
        <div class="absolute inset-0 bg-brass/[0.08] mix-blend-soft-light" />
        <!-- extra scrim on the right so the principles stay legible -->
        <div class="absolute inset-0 hidden bg-gradient-to-l from-ink/80 via-ink/20 to-transparent lg:block" />
      </div>

      <div class="shell relative flex flex-1 flex-col justify-center pb-10 pt-[calc(var(--header-h)+2rem)] sm:pb-14">
        <div class="grid items-end gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-16">
          <div v-reveal="{ stagger: true }" class="max-w-4xl">
            <p class="eyebrow eyebrow--line mb-8 text-ivory/80" data-reveal>{{ t('studio.eyebrow') }}</p>
            <h1 class="heading-display text-ivory" data-reveal>
              <span class="block">{{ t('studio.titleLine1') }} {{ t('studio.titleLine2') }}</span>
              <span class="block">{{ t('studio.titleLine3') }}</span>
            </h1>
            <p class="mt-8 max-w-xl text-lead text-ivory/80" data-reveal>{{ t('studio.intro') }}</p>
            <div class="mt-10 flex flex-wrap gap-3 sm:gap-4" data-reveal>
              <NuxtLink to="/projects" class="btn-primary">
                {{ t('home.cta') }}
                <span class="btn-arrow" aria-hidden="true">→</span>
              </NuxtLink>
              <NuxtLink to="/contact" class="btn-ghost">{{ t('nav.contact') }}</NuxtLink>
            </div>
          </div>

          <!-- three principles, styled like the home hero caption card -->
          <ul v-reveal="{ stagger: true, delay: 0.2 }" class="space-y-6 border-l border-brass/50 pl-6">
            <li v-for="item in principles" :key="item.title" data-reveal>
              <h2 class="font-display text-h4 text-ivory">{{ item.title }}</h2>
              <p class="mt-1 text-body text-ivory/80">{{ item.text }}</p>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- SCREEN 2 — philosophy over a second photo -->
    <section class="snap-block snap-block--studio relative flex flex-col justify-center overflow-hidden">
      <img :src="secondImage" alt="" class="absolute inset-0 -z-10 h-full w-full object-cover">
      <div class="absolute inset-0 -z-10 bg-ink/70" />
      <div class="absolute inset-0 -z-10 bg-gradient-to-r from-ink/90 via-ink/40 to-transparent" />
      <div class="absolute inset-0 -z-10 bg-gradient-to-t from-ink/80 via-transparent to-ink/60" />

      <div class="shell w-full pb-12 pt-[calc(var(--header-h)+2rem)]">
        <p v-reveal class="eyebrow eyebrow--line mb-16 text-ivory/80">{{ t('studio.philosophy') }}</p>

        <blockquote v-reveal class="relative max-w-4xl font-display studio-quote italic text-ivory">
          <span class="absolute -left-3 -top-14 font-display text-[8rem] leading-none text-brass/40" aria-hidden="true">“</span>
          {{ t('studio.body1') }}
        </blockquote>

        <div v-reveal="{ delay: 0.1 }" class="mt-12 flex max-w-2xl items-start gap-6">
          <span class="mt-3 h-px w-16 shrink-0 bg-brass" aria-hidden="true" />
          <p class="text-lead text-ivory/80">{{ t('studio.body2') }}</p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.studio-quote { font-size: clamp(2rem, 1rem + 2.4vw, 3.6rem); line-height: 1.12; }
.studio-hero__img { animation: studio-zoom 2.4s cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes studio-zoom { from { transform: scale(1.12); } to { transform: scale(1); } }
@media (prefers-reduced-motion: reduce) { .studio-hero__img { animation: none; } }
</style>
