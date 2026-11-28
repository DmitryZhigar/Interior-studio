<script setup lang="ts">
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const { t } = useLocale()

const principles = computed(() => [
  { n: '01', title: t('studio.statementLine1'), text: t('ui.principle1') },
  { n: '02', title: t('studio.statementLine2'), text: t('ui.principle2') },
  { n: '03', title: t('studio.statementLine3'), text: t('ui.principle3') }
])

const imageWrap = ref<HTMLElement | null>(null)
let ctx: gsap.Context | undefined

onMounted(() => {
  if (!imageWrap.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  gsap.registerPlugin(ScrollTrigger)

  ctx = gsap.context(() => {
    // gentle parallax + "curtain" reveal on the studio image
    gsap.fromTo('[data-parallax]', { yPercent: -6 }, {
      yPercent: 6,
      ease: 'none',
      scrollTrigger: { trigger: imageWrap.value, start: 'top bottom', end: 'bottom top', scrub: true }
    })
    gsap.fromTo(imageWrap.value, { clipPath: 'inset(12% 6% 12% 6%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)',
      ease: 'none',
      scrollTrigger: { trigger: imageWrap.value, start: 'top 90%', end: 'top 30%', scrub: true }
    })
  }, imageWrap.value)
})

onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <div>
    <!-- INTRO -->
    <section class="shell mb-section">
      <div
        v-reveal="{ stagger: true }"
        class="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-end"
      >
        <div>
          <p
            class="eyebrow eyebrow--line mb-6"
            data-reveal
          >
            {{ t('studio.eyebrow') }}
          </p>

          <h1
            class="heading-display text-ivory"
            data-reveal
          >
            {{ t('studio.titleLine1') }}
            <span class="accent-italic">{{ t('studio.titleLine2') }}</span><br>
            {{ t('studio.titleLine3') }}
          </h1>
        </div>

        <p
          class="max-w-xl text-lead text-ivory-muted lg:pb-4"
          data-reveal
        >
          {{ t('studio.intro') }}
        </p>
      </div>
    </section>

    <!-- IMAGE -->
    <section class="shell mb-section">
      <div
        ref="imageWrap"
        class="relative aspect-[4/5] overflow-hidden bg-ink-800 sm:aspect-[16/9]"
      >
        <img
          src="https://images.unsplash.com/photo-1511818966892-d7d671e672a2?q=80&w=2000&auto=format&fit=crop"
          alt=""
          data-parallax
          class="absolute inset-x-0 top-[-8%] h-[116%] w-full object-cover"
        >
        <div class="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
      </div>
    </section>

    <!-- PHILOSOPHY -->
    <section class="shell">
      <div
        v-reveal
        class="section-index mb-12"
      >
        <span class="section-index__num">01</span>
        <span>{{ t('studio.philosophy') }}</span>
        <span class="section-index__rule" />
      </div>

      <div class="grid gap-14 lg:grid-cols-2 lg:gap-20">
        <blockquote
          v-reveal
          class="relative font-display text-h2 italic text-ivory"
        >
          <span
            class="absolute -left-2 -top-10 font-display text-[7rem] leading-none text-brass/30"
            aria-hidden="true"
          >“</span>
          {{ t('studio.body1') }}
        </blockquote>

        <div v-reveal="{ delay: 0.1 }">
          <p class="text-lead text-ivory-muted">
            {{ t('studio.body2') }}
          </p>
        </div>
      </div>

      <div
        v-reveal
        class="section-index mb-4 mt-section"
      >
        <span class="section-index__num">02</span>
        <span>{{ t('ui.principles') }}</span>
        <span class="section-index__rule" />
      </div>

      <ol
        v-reveal="{ stagger: true }"
        class="divide-y divide-[var(--border-color)]"
      >
        <li
          v-for="item in principles"
          :key="item.n"
          data-reveal
          class="group grid gap-4 py-10 transition-colors duration-500 md:grid-cols-[6rem_minmax(0,1fr)_minmax(0,1fr)] md:items-baseline md:gap-10"
        >
          <span class="font-display text-h3 italic text-brass">{{ item.n }}</span>
          <h2 class="heading-2 text-ivory transition-transform duration-700 ease-out-expo group-hover:translate-x-2">
            {{ item.title }}
          </h2>
          <p class="max-w-md text-body text-ivory-muted">
            {{ item.text }}
          </p>
        </li>
      </ol>
    </section>
  </div>
</template>
