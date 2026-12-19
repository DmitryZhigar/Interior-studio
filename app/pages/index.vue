<script setup lang="ts">
const { t } = useLocale()
const { openEstimate } = useEstimateModal()

const { data: projects } = await useFetch('/api/projects')
const { data: heroSlides } = await useFetch('/api/hero-slides', { default: () => [] })
const { data: pricingExamples } = await useFetch<Record<string, string | null>>('/api/pricing-examples', {
  default: () => ({})
})

const exampleTierByCard: Record<string, string> = {
  basic: 'basic',
  axon: '3d-axo',
  full: 'full',
  max: 'maximum'
}

const examplePdfUrl = (cardId: string) => {
  const tier = exampleTierByCard[cardId]
  return (tier && pricingExamples.value?.[tier]) || ''
}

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
    featured: false,
    items: collectItems('basic')
  },
  {
    id: 'axon',
    icon: 'axon' as const,
    name: t('pricing.axonName'),
    subtitle: t('pricing.axonSubtitle'),
    price: t('pricing.axonPrice'),
    featured: false,
    items: collectItems('axon')
  },
  {
    id: 'full',
    icon: 'full' as const,
    name: t('pricing.fullName'),
    subtitle: t('pricing.fullSubtitle'),
    price: t('pricing.fullPrice'),
    featured: true,
    items: collectItems('full')
  },
  {
    id: 'max',
    icon: 'max' as const,
    name: t('pricing.maxName'),
    subtitle: t('pricing.maxSubtitle'),
    price: t('pricing.maxPrice'),
    featured: false,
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
      class="snap-block home-section bg-[var(--bg-main)]"
      aria-labelledby="pricing-title"
    >
      <div class="shell-wide">
        <div class="pricing-head mb-6 flex flex-col gap-4 lg:mb-8 lg:flex-row lg:items-end lg:justify-between">
          <div class="flex flex-col gap-[14px]">
            <p class="text-[11px] font-bold uppercase tracking-normal text-[#B91C1C]">{{ t('pricing.kicker') }}</p>
            <h2
              id="pricing-title"
              class="heading-2 text-[#F6F3EF]"
            >
              {{ t('pricing.title') }}
            </h2>
          </div>
          <p class="max-w-[420px] text-[15px] font-normal leading-6 text-[#BDB7AF] lg:text-end">
            {{ t('pricing.text') }}
          </p>
        </div>

        <div class="grid gap-4 overflow-visible md:grid-cols-2 xl:grid-cols-4 xl:gap-[27px]">
          <article
            v-for="item in packages"
            :key="item.id"
            class="pricing-card flex min-h-0 flex-col rounded-[8px] border bg-[#ffffff0a] px-[22px] pb-4 pt-[26px]"
            tabindex="0"
          >
            <div class="pricing-name min-h-[78px]">
              <h3 class="text-[20px] font-semibold leading-normal text-[#F6F3EF]">{{ item.name }}</h3>
              <p class="mt-2 text-[13px] font-normal leading-normal text-[#BDB7AF]">{{ item.subtitle }}</p>
            </div>

            <div class="pricing-price-row mt-2 flex min-h-[46px] items-end justify-between gap-2">
              <p class="flex items-baseline gap-[7px] whitespace-nowrap text-[#F6F3EF]">
                <span class="pricing-amount text-[28px] font-semibold leading-none xl:text-[34px]">{{ item.price }}</span>
                <span class="text-[13px] font-normal text-[#BDB7AF]">{{ t('pricing.perMeter') }}</span>
              </p>
              <PricingIcon :name="item.icon" />
            </div>

            <div class="mt-3 h-px w-full bg-[#ffffff2e]" />

            <p class="pricing-composition mt-5 text-[10px] font-bold uppercase tracking-normal text-[#BDB7AF]">
              {{ t('pricing.composition') }}
            </p>

            <ul class="pricing-list mt-3 flex-1 text-[13px] font-normal leading-[21px] text-[#F6F3EF]">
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
              class="pricing-cta mt-4 inline-flex h-[50px] w-full items-center justify-center rounded-[6px] px-5 text-[12px] font-bold uppercase tracking-[0.04em] transition-colors duration-300 ease-out"
              @click="openEstimate({ packageName: item.name })"
            >
              {{ t('pricing.cta') }}
            </button>

            <a
              v-if="examplePdfUrl(item.id)"
              :href="examplePdfUrl(item.id)"
              target="_blank"
              rel="noopener noreferrer"
              class="pricing-example mt-3 text-center text-[10px] font-bold text-[#BDB7AF] underline underline-offset-4 transition hover:text-ivory"
            >
              {{ t('pricing.example') }}
            </a>
            <NuxtLink
              v-else
              to="/projects"
              class="pricing-example mt-3 text-center text-[10px] font-bold text-[#BDB7AF] underline underline-offset-4 transition hover:text-ivory"
            >
              {{ t('pricing.example') }}
            </NuxtLink>
          </article>
        </div>
      </div>
    </section>

    <section
      id="projects"
      class="snap-block home-section band"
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
          class="grid gap-5 lg:grid-cols-2 lg:gap-5"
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

        <div class="home-section__cta mt-10 flex justify-center">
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
      class="snap-block home-section bg-[var(--bg-main)]"
      aria-labelledby="about-title"
    >
      <div class="shell">
        <div class="about-layout flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-20">
          <div class="flex min-w-0 flex-1 flex-col gap-5">
            <p class="text-[11px] font-bold uppercase tracking-normal text-[#B91C1C]">{{ t('about.kicker') }}</p>
            <h2
              id="about-title"
              class="max-w-[518px] text-[clamp(1.75rem,1.15rem+1.8vw,2.625rem)] font-semibold leading-[52px] text-[#F6F3EF]"
            >
              {{ t('about.title').replace('\n', ' ') }}
            </h2>
          </div>
          <div class="about-copy flex w-full flex-col gap-6 lg:w-[490px]">
            <p class="text-[16px] font-normal leading-[26px] text-[#BDB7AF]">{{ t('about.text') }}</p>
            <NuxtLink
              to="/studio"
              class="btn-outline w-[165px]"
            >
              {{ t('about.cta') }}
            </NuxtLink>
          </div>
        </div>

        <div class="about-advs mt-12 grid gap-6 md:grid-cols-3">
          <article
            v-for="item in advantages"
            :key="item.n"
            class="flex flex-col gap-[14px] border-t border-[#ffffff29] pt-[22px]"
          >
            <p class="text-[12px] font-bold text-[#B91C1C]">{{ item.n }}</p>
            <h3 class="text-[19px] font-semibold text-[#F6F3EF]">{{ item.title }}</h3>
            <p class="text-[14px] font-normal leading-[22px] text-[#BDB7AF]">{{ item.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section
      id="stages"
      class="snap-block home-section band"
      aria-labelledby="stages-title"
    >
      <div class="shell">
        <SectionHead
          :kicker="t('stages.kicker')"
          :title="t('stages.title')"
          :text="t('stages.text')"
          title-id="stages-title"
        />

        <ol class="stages-list grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <li
            v-for="step in steps"
            :key="step.n"
            class="flex flex-col gap-[22px] border-t border-[#ffffff2e] pt-6"
          >
            <p class="text-[28px] font-semibold text-[#B91C1C]">{{ step.n }}</p>
            <h3 class="text-[18px] font-semibold text-[#F6F3EF]">{{ step.title }}</h3>
            <p class="text-[14px] font-normal leading-[22px] text-[#BDB7AF]">{{ step.text }}</p>
          </li>
        </ol>
      </div>
    </section>

    <section
      id="renovation"
      class="snap-block home-section bg-[var(--bg-main)]"
      aria-labelledby="renovation-title"
    >
      <div class="shell">
        <SectionHead
          :kicker="t('renovation.kicker')"
          :title="t('renovation.title')"
          :text="t('renovation.text')"
          title-id="renovation-title"
        />

        <div class="renovation-grid grid gap-5 lg:grid-cols-2">
          <article class="renovation-card flex flex-col gap-[22px] rounded-[8px] border border-[#ffffff2e] bg-[#ffffff0a] p-[30px]">
            <div class="renovation-card__intro flex min-h-[125px] flex-col gap-3">
              <h3 class="text-[23px] font-semibold text-[#F6F3EF]">{{ t('renovation.turnkeyTitle') }}</h3>
              <p class="text-[14px] font-normal leading-[22px] text-[#BDB7AF]">{{ t('renovation.turnkeyText') }}</p>
            </div>
            <ul class="text-[14px] font-normal leading-[27px] text-[#F6F3EF]">
              <li
                v-for="n in 3"
                :key="n"
              >
                {{ t(`renovation.turnkeyItem${n}`) }}
              </li>
            </ul>
            <button
              type="button"
              class="btn-primary w-full"
              @click="openEstimate({ service: t('renovation.turnkeyTitle') })"
            >
              {{ t('renovation.turnkeyCta') }}
            </button>
          </article>

          <article class="renovation-card flex flex-col gap-[22px] rounded-[8px] border border-[#ffffff2e] bg-[#ffffff0a] p-[30px]">
            <div class="renovation-card__intro flex min-h-[125px] flex-col gap-3">
              <h3 class="text-[23px] font-semibold text-[#F6F3EF]">{{ t('renovation.authorTitle') }}</h3>
              <p class="text-[14px] font-normal leading-[22px] text-[#BDB7AF]">{{ t('renovation.authorText') }}</p>
            </div>
            <ul class="min-h-[81px] text-[14px] font-normal leading-[27px] text-[#F6F3EF]">
              <li
                v-for="n in 2"
                :key="n"
              >
                {{ t(`renovation.authorItem${n}`) }}
              </li>
            </ul>
            <button
              type="button"
              class="btn-outline w-full"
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
      class="snap-block home-section band"
      aria-labelledby="contacts-title"
    >
      <div class="shell">
        <div class="contacts-layout grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,590px)] lg:items-start lg:gap-20">
          <div class="flex flex-col gap-6">
            <p class="text-[11px] font-bold uppercase tracking-normal text-[#B91C1C]">{{ t('home.contactKicker') }}</p>
            <h2
              id="contacts-title"
              class="contacts-title whitespace-pre-line text-[clamp(1.75rem,1.15rem+1.8vw,2.625rem)] font-semibold leading-[52px] text-[#F6F3EF]"
            >
              {{ t('home.contactTitle') }}
            </h2>
            <p class="text-[16px] font-normal leading-[26px] text-[#BDB7AF]">{{ t('home.contactText') }}</p>

            <dl class="contacts-details flex flex-col gap-[9px] pt-[22px]">
              <div>
                <dd>
                  <a
                    :href="`tel:${'+995599004476'}`"
                    class="text-[23px] font-semibold text-[#F6F3EF] hover:text-accent"
                    dir="ltr"
                  >+995 599 00 44 76</a>
                </dd>
              </div>
              <div>
                <dd>
                  <a
                    href="mailto:sgrigorev353@gmail.com"
                    class="text-[15px] font-normal text-[#BDB7AF] hover:text-ivory"
                    dir="ltr"
                  >sgrigorev353@gmail.com</a>
                </dd>
              </div>
              <div>
                <dd class="text-[14px] font-normal text-[#BDB7AF]">{{ t('contact.locationValue') }}</dd>
              </div>
            </dl>
          </div>

          <HomeLeadForm />
        </div>
      </div>
    </section>
  </div>
</template>
