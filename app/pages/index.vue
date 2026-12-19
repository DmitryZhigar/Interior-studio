<script setup lang="ts">
const { t } = useLocale()
const { openEstimate } = useEstimateModal()

const { data: projects } = await useFetch('/api/projects')
const { data: heroSlides } = await useFetch('/api/hero-slides', { default: () => [] })

const featured = computed(() => (projects.value || []).slice(0, 2))

const packages = computed(() => [
  {
    id: 'basic',
    icon: 'basic' as const,
    name: t('pricing.basicName'),
    price: t('pricing.basicPrice'),
    featured: false,
    items: [1, 2, 3, 4, 5].map(n => t(`pricing.basicItem${n}`)),
    link: t('pricing.example')
  },
  {
    id: 'axon',
    icon: 'axon' as const,
    name: t('pricing.axonName'),
    price: t('pricing.axonPrice'),
    featured: false,
    items: [1, 2, 3, 4, 5].map(n => t(`pricing.axonItem${n}`)),
    link: t('pricing.details')
  },
  {
    id: 'full',
    icon: 'full' as const,
    name: t('pricing.fullName'),
    price: t('pricing.fullPrice'),
    featured: true,
    items: [1, 2, 3, 4, 5].map(n => t(`pricing.fullItem${n}`)),
    link: t('pricing.details')
  },
  {
    id: 'max',
    icon: 'max' as const,
    name: t('pricing.maxName'),
    price: t('pricing.maxPrice'),
    featured: false,
    items: [1, 2, 3, 4, 5].map(n => t(`pricing.maxItem${n}`)),
    link: t('pricing.details')
  }
])

const advantages = computed(() => [1, 2, 3].map(n => ({
  n: String(n).padStart(2, '0'),
  title: t(`about.adv${n}Title`),
  text: t(`about.adv${n}Text`)
})))

const steps = computed(() => [1, 2, 3, 4].map(n => ({
  n: String(n).padStart(2, '0'),
  title: t(`stages.step${n}Title`),
  text: t(`stages.step${n}Text`)
})))
</script>

<template>
  <div>
    <HeroSlider
      :projects="projects"
      :slides="heroSlides"
    />

    <section
      id="services"
      class="shell py-section"
      aria-labelledby="pricing-title"
    >
      <SectionHead
        :kicker="t('pricing.kicker')"
        :title="t('pricing.title')"
        :text="t('pricing.text')"
        title-id="pricing-title"
      />

      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article
          v-for="item in packages"
          :key="item.id"
          class="flex flex-col rounded-xl border bg-[var(--bg-card)] p-5"
          :class="item.featured ? 'border-accent' : 'border-[var(--border-color)]'"
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <h3 class="text-lg font-semibold text-ivory">{{ item.name }}</h3>
              <p class="mt-4 text-3xl font-semibold text-ivory">
                {{ item.price }}
                <span class="text-base font-medium text-ivory-muted">{{ t('pricing.perMeter') }}</span>
              </p>
            </div>
            <PricingIcon :name="item.icon" />
          </div>

          <ul class="mt-6 flex-1 space-y-2 border-t border-[var(--border-color)] pt-5 text-caption text-ivory-muted">
            <li
              v-for="line in item.items"
              :key="line"
              class="flex gap-2"
            >
              <span class="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
              <span>{{ line }}</span>
            </li>
          </ul>

          <button
            type="button"
            class="mt-6 w-full"
            :class="item.featured ? 'btn-primary' : 'btn-outline'"
            @click="openEstimate({ packageName: item.name })"
          >
            {{ t('pricing.cta') }}
          </button>

          <NuxtLink
            to="/projects"
            class="mt-4 text-center text-caption text-ivory-muted underline underline-offset-4 transition hover:text-ivory"
          >
            {{ item.link }}
          </NuxtLink>
        </article>
      </div>
    </section>

    <section
      id="projects"
      class="shell py-section"
      aria-labelledby="projects-title"
    >
      <SectionHead
        :kicker="t('home.projectsKicker')"
        :title="t('home.projectsTitle')"
        :text="t('home.projectsText')"
        title-id="projects-title"
      />

      <div
        v-if="featured.length"
        class="grid gap-5 lg:grid-cols-2"
      >
        <ProjectCard
          v-for="(project, index) in featured"
          :key="project.id"
          :project="project"
          :index="index"
          variant="featured"
        />
      </div>

      <p
        v-else
        class="py-10 text-center text-ivory-muted"
      >
        {{ t('ui.empty') }}
      </p>

      <div class="mt-10 flex justify-center">
        <NuxtLink
          to="/projects"
          class="btn-outline"
        >
          {{ t('home.allProjects') }}
        </NuxtLink>
      </div>
    </section>

    <section
      id="about"
      class="shell py-section"
      aria-labelledby="about-title"
    >
      <div class="grid gap-8 lg:grid-cols-2 lg:items-end">
        <div>
          <p class="eyebrow mb-4">{{ t('about.kicker') }}</p>
          <h2
            id="about-title"
            class="heading-2 max-w-xl text-ivory"
          >
            {{ t('about.title') }}
          </h2>
        </div>
        <div>
          <p class="text-body text-ivory-muted">{{ t('about.text') }}</p>
          <NuxtLink
            to="/studio"
            class="btn-outline mt-6"
          >
            {{ t('about.cta') }}
          </NuxtLink>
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

    <section
      id="stages"
      class="shell py-section"
      aria-labelledby="stages-title"
    >
      <SectionHead
        :kicker="t('stages.kicker')"
        :title="t('stages.title')"
        :text="t('stages.text')"
        title-id="stages-title"
      />

      <ol class="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
        <li
          v-for="step in steps"
          :key="step.n"
          class="border-t border-[var(--border-color)] pt-6"
        >
          <p class="text-2xl font-semibold text-accent">{{ step.n }}</p>
          <h3 class="mt-4 text-lg font-semibold text-ivory">{{ step.title }}</h3>
          <p class="mt-3 text-body text-ivory-muted">{{ step.text }}</p>
        </li>
      </ol>
    </section>

    <section
      id="renovation"
      class="shell py-section"
      aria-labelledby="renovation-title"
    >
      <SectionHead
        :kicker="t('renovation.kicker')"
        :title="t('renovation.title')"
        :text="t('renovation.text')"
        title-id="renovation-title"
      />

      <div class="grid gap-5 lg:grid-cols-2">
        <article class="flex flex-col rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 sm:p-8">
          <h3 class="heading-3 text-ivory">{{ t('renovation.turnkeyTitle') }}</h3>
          <p class="mt-4 text-body text-ivory-muted">{{ t('renovation.turnkeyText') }}</p>
          <ul class="mt-6 flex-1 space-y-2 text-caption text-ivory-muted">
            <li
              v-for="n in 4"
              :key="n"
            >
              {{ t(`renovation.turnkeyItem${n}`) }}
            </li>
          </ul>
          <button
            type="button"
            class="btn-primary mt-8 w-full"
            @click="openEstimate({ service: t('renovation.turnkeyTitle') })"
          >
            {{ t('renovation.turnkeyCta') }}
          </button>
        </article>

        <article class="flex flex-col rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 sm:p-8">
          <h3 class="heading-3 text-ivory">{{ t('renovation.authorTitle') }}</h3>
          <p class="mt-4 text-body text-ivory-muted">{{ t('renovation.authorText') }}</p>
          <ul class="mt-6 flex-1 space-y-2 text-caption text-ivory-muted">
            <li
              v-for="n in 4"
              :key="n"
            >
              {{ t(`renovation.authorItem${n}`) }}
            </li>
          </ul>
          <button
            type="button"
            class="btn-outline mt-8 w-full"
            @click="openEstimate({ service: t('renovation.authorTitle') })"
          >
            {{ t('renovation.authorCta') }}
          </button>
        </article>
      </div>
    </section>

    <section
      id="contacts"
      class="shell py-section"
      aria-labelledby="contacts-title"
    >
      <div class="grid gap-10 lg:grid-cols-2 lg:items-start">
        <div>
          <p class="eyebrow mb-4">{{ t('home.contactKicker') }}</p>
          <h2
            id="contacts-title"
            class="heading-2 text-ivory"
          >
            {{ t('home.contactTitle') }}
          </h2>
          <p class="mt-5 max-w-md text-body text-ivory-muted">{{ t('home.contactText') }}</p>

          <dl class="mt-10 space-y-5">
            <div>
              <dt class="text-caption uppercase tracking-[0.14em] text-ivory-muted">{{ t('contact.phone') }}</dt>
              <dd class="mt-1">
                <a
                  :href="`tel:${'+995599004476'}`"
                  class="text-lg font-semibold text-ivory hover:text-accent"
                  dir="ltr"
                >+995 599 00 44 76</a>
              </dd>
            </div>
            <div>
              <dt class="text-caption uppercase tracking-[0.14em] text-ivory-muted">{{ t('contact.email') }}</dt>
              <dd class="mt-1">
                <a
                  href="mailto:sgrigorev353@gmail.com"
                  class="text-lg font-semibold text-ivory hover:text-accent"
                  dir="ltr"
                >sgrigorev353@gmail.com</a>
              </dd>
            </div>
            <div>
              <dt class="text-caption uppercase tracking-[0.14em] text-ivory-muted">{{ t('contact.location') }}</dt>
              <dd class="mt-1 text-lg font-semibold text-ivory">{{ t('contact.locationValue') }}</dd>
            </div>
          </dl>

          <SocialLinks class="mt-8" />
        </div>

        <HomeLeadForm />
      </div>
    </section>
  </div>
</template>
