<script setup lang="ts">
const { t } = useLocale()
const { openEstimate } = useEstimateModal()

const { data: projects } = await useFetch('/api/projects')
const { data: heroSlides } = await useFetch('/api/hero-slides', { default: () => [] })

const featured = computed(() => (projects.value || []).slice(0, 2))

const collectItems = (prefix: string) => {
  const items: string[] = []
  for (let n = 1; n <= 12; n++) {
    const path = `pricing.${prefix}Item${n}`
    const value = t(path)
    if (!value || value === path) break
    items.push(value)
  }
  return items
}

const packages = computed(() => [
  {
    id: 'basic',
    icon: 'basic' as const,
    name: t('pricing.basicName'),
    subtitle: t('pricing.basicSubtitle'),
    price: t('pricing.basicPrice'),
    items: collectItems('basic')
  },
  {
    id: 'axon',
    icon: 'axon' as const,
    name: t('pricing.axonName'),
    subtitle: t('pricing.axonSubtitle'),
    price: t('pricing.axonPrice'),
    items: collectItems('axon')
  },
  {
    id: 'full',
    icon: 'full' as const,
    name: t('pricing.fullName'),
    subtitle: t('pricing.fullSubtitle'),
    price: t('pricing.fullPrice'),
    items: collectItems('full')
  },
  {
    id: 'max',
    icon: 'max' as const,
    name: t('pricing.maxName'),
    subtitle: t('pricing.maxSubtitle'),
    price: t('pricing.maxPrice'),
    items: collectItems('max')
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

const isAccentLine = (line: string) => line.trim().startsWith('+')
</script>

<template>
  <div>
    <HeroSlider
      :projects="projects"
      :slides="heroSlides"
    />

    <section
      id="services"
      class="snap-block bg-[var(--bg-main)] pb-8 pt-[112px] xl:pb-10"
      aria-labelledby="pricing-title"
    >
      <div class="shell-wide">
        <div class="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
          <div>
            <p class="eyebrow mb-3">{{ t('pricing.kicker') }}</p>
            <h2
              id="pricing-title"
              class="heading-2 text-ivory"
            >
              {{ t('pricing.title') }}
            </h2>
          </div>
          <p class="max-w-[28rem] text-body text-ivory-muted lg:justify-self-end lg:text-end">
            {{ t('pricing.text') }}
          </p>
        </div>

        <div class="grid gap-4 overflow-visible md:grid-cols-2 xl:grid-cols-4 xl:gap-[27px]">
          <article
            v-for="item in packages"
            :key="item.id"
            class="group relative flex min-h-0 origin-center flex-col overflow-hidden rounded-[8px] border border-white/[0.18] bg-white/[0.04] p-5 transition-all duration-300 ease-out will-change-transform hover:z-10 hover:scale-[1.025] hover:border-[#B91C1C] hover:shadow-[0_18px_42px_rgba(0,0,0,0.45)] focus-within:z-10 focus-within:scale-[1.025] focus-within:border-[#B91C1C] focus-within:shadow-[0_18px_42px_rgba(0,0,0,0.45)] motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:focus-within:scale-100"
          >
            <div class="relative min-h-[72px]">
              <div class="min-w-0 pr-[80px]">
                <h3 class="text-[1.25rem] font-semibold leading-tight text-ivory xl:text-[1.375rem]">{{ item.name }}</h3>
                <p class="mt-1 text-[12.5px] leading-[1.45] text-ivory-muted">{{ item.subtitle }}</p>
              </div>
              <div class="absolute right-0 top-0 flex h-[72px] w-[72px] items-center justify-center">
                <PricingIcon :name="item.icon" />
              </div>
            </div>

            <p class="mt-4 text-[28px] font-semibold leading-none text-ivory xl:text-[32px]">
              {{ item.price }}
              <span class="text-base font-medium text-ivory-muted">{{ t('pricing.perMeter') }}</span>
            </p>

            <div class="my-3 h-px w-full bg-white/[0.18]" />

            <p class="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-ivory-muted">
              {{ t('pricing.composition') }}
            </p>

            <ul class="mt-2 flex-1 space-y-1.5 text-[12.5px] leading-[1.45] text-ivory-muted">
              <li
                v-for="line in item.items"
                :key="line"
                :class="isAccentLine(line) ? 'text-[#E78277]' : ''"
              >
                {{ line }}
              </li>
            </ul>

            <button
              type="button"
              class="btn-outline mt-4 h-[44px] w-full xl:h-[50px] group-hover:border-[#B91C1C] group-hover:bg-[#B91C1C] group-hover:text-white group-focus-within:border-[#B91C1C] group-focus-within:bg-[#B91C1C] group-focus-within:text-white hover:border-[#C81E1E] hover:bg-[#C81E1E] hover:text-white"
              @click="openEstimate({ packageName: item.name })"
            >
              {{ t('pricing.cta') }}
            </button>

            <NuxtLink
              to="/projects"
              class="mt-3 text-center text-[12.5px] text-[#787878] underline underline-offset-4 transition hover:text-ivory"
            >
              {{ t('pricing.example') }}
            </NuxtLink>
          </article>
        </div>
      </div>
    </section>

    <section
      id="projects"
      class="snap-block band py-section"
      aria-labelledby="projects-title"
    >
      <div class="shell">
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
            class="btn-outline min-w-[193px]"
          >
            {{ t('home.allProjects') }}
          </NuxtLink>
        </div>
      </div>
    </section>

    <section
      id="about"
      class="snap-block bg-[var(--bg-main)] py-section"
      aria-labelledby="about-title"
    >
      <div class="shell">
        <div class="grid gap-8 lg:grid-cols-2 lg:items-end">
          <div>
            <p class="eyebrow mb-4">{{ t('about.kicker') }}</p>
            <h2
              id="about-title"
              class="heading-2 max-w-xl whitespace-pre-line text-ivory"
            >
              {{ t('about.title') }}
            </h2>
          </div>
          <div>
            <p class="text-body text-ivory-muted">{{ t('about.text') }}</p>
            <NuxtLink
              to="/studio"
              class="btn-outline mt-6 min-w-[165px]"
            >
              {{ t('about.cta') }}
            </NuxtLink>
          </div>
        </div>

        <div class="mt-12 grid gap-8 md:grid-cols-3">
          <article
            v-for="item in advantages"
            :key="item.n"
            class="border-t border-white/[0.16] pt-6"
          >
            <p class="text-sm font-bold text-accent">{{ item.n }}</p>
            <h3 class="mt-3 text-lg font-semibold text-ivory">{{ item.title }}</h3>
            <p class="mt-3 text-body text-ivory-muted">{{ item.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section
      id="stages"
      class="snap-block band py-section"
      aria-labelledby="stages-title"
    >
      <div class="shell">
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
            class="border-t border-white/[0.18] pt-6"
          >
            <p class="text-2xl font-semibold text-accent">{{ step.n }}</p>
            <h3 class="mt-4 text-lg font-semibold text-ivory">{{ step.title }}</h3>
            <p class="mt-3 text-body text-ivory-muted">{{ step.text }}</p>
          </li>
        </ol>
      </div>
    </section>

    <section
      id="renovation"
      class="snap-block bg-[var(--bg-main)] py-section"
      aria-labelledby="renovation-title"
    >
      <div class="shell">
        <SectionHead
          :kicker="t('renovation.kicker')"
          :title="t('renovation.title')"
          :text="t('renovation.text')"
          title-id="renovation-title"
        />

        <div class="grid gap-5 lg:grid-cols-2">
          <article class="flex min-h-[362px] flex-col rounded-[8px] border border-white/[0.18] bg-white/[0.04] p-[31px]">
            <h3 class="heading-3 text-ivory">{{ t('renovation.turnkeyTitle') }}</h3>
            <p class="mt-4 text-body text-ivory-muted">{{ t('renovation.turnkeyText') }}</p>
            <ul class="mt-6 flex-1 space-y-2 text-caption text-ivory-muted">
              <li
                v-for="n in 3"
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

          <article class="flex min-h-[362px] flex-col rounded-[8px] border border-white/[0.18] bg-white/[0.04] p-[31px]">
            <h3 class="heading-3 text-ivory">{{ t('renovation.authorTitle') }}</h3>
            <p class="mt-4 text-body text-ivory-muted">{{ t('renovation.authorText') }}</p>
            <ul class="mt-6 flex-1 space-y-2 text-caption text-ivory-muted">
              <li
                v-for="n in 2"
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
      </div>
    </section>

    <section
      id="contacts"
      class="snap-block band py-section"
      aria-labelledby="contacts-title"
    >
      <div class="shell">
        <div class="grid gap-10 lg:grid-cols-[minmax(0,626px)_minmax(0,590px)] lg:items-start lg:justify-between">
          <div>
            <p class="eyebrow mb-4">{{ t('home.contactKicker') }}</p>
            <h2
              id="contacts-title"
              class="heading-2 whitespace-pre-line text-ivory"
            >
              {{ t('home.contactTitle') }}
            </h2>
            <p class="mt-5 max-w-md text-body text-ivory-muted">{{ t('home.contactText') }}</p>

            <dl class="mt-10 space-y-5">
              <div>
                <dd>
                  <a
                    :href="`tel:${'+995599004476'}`"
                    class="text-lg font-semibold text-ivory hover:text-accent"
                    dir="ltr"
                  >+995 599 00 44 76</a>
                </dd>
              </div>
              <div>
                <dd>
                  <a
                    href="mailto:sgrigorev353@gmail.com"
                    class="text-lg font-semibold text-ivory hover:text-accent"
                    dir="ltr"
                  >sgrigorev353@gmail.com</a>
                </dd>
              </div>
              <div>
                <dd class="text-lg font-semibold text-ivory">{{ t('contact.locationValue') }}</dd>
              </div>
            </dl>
          </div>

          <HomeLeadForm />
        </div>
      </div>
    </section>
  </div>
</template>
