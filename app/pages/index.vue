<script setup lang="ts">
const { t } = useLocale()

const { data: projects } = await useFetch('/api/projects')
// slides chosen in /admin/slider (empty = default: studio slide + first projects)
const { data: heroSlides } = await useFetch('/api/hero-slides', { default: () => [] })

const PAGE = 3
const featured = computed(() => (projects.value || []).slice(0, PAGE))

// «Показать больше»: each click reveals the next three projects below the first row
const shownCount = ref(PAGE)
const moreProjects = computed(() => (projects.value || []).slice(PAGE, shownCount.value))
const hasMore = computed(() => (projects.value || []).length > shownCount.value)
const moreGrid = ref<any>(null)
const showMore = async () => {
  // relax the mandatory snap first, then keep the page in place while the cards are
  // inserted (scroll anchoring would otherwise jump), and glide to the new row
  document.documentElement.classList.add('snap-home-open')
  const top = window.scrollY
  const firstNew = shownCount.value - PAGE
  shownCount.value += PAGE
  await nextTick()
  window.scrollTo({ top, behavior: 'instant' as ScrollBehavior })
  const gridEl: HTMLElement | undefined = moreGrid.value?.$el ?? moreGrid.value
  const card = gridEl?.children[firstNew] as HTMLElement | undefined
  if (card) {
    const header = parseFloat(getComputedStyle(document.documentElement).fontSize) * 5.5
    const target = card.getBoundingClientRect().top + window.scrollY - header - 24
    if (target > top) window.scrollTo({ top: target, behavior: 'smooth' })
  }
}

const steps = computed(() => [1, 2, 3, 4].map(n => ({
  n: String(n).padStart(2, '0'),
  title: t(`ui.step${n}Title`),
  text: t(`ui.step${n}Text`)
})))

// full-page scroll snapping is scoped to the home page (class is removed on leave)
// once more cards are shown the section is taller than the screen: relax the mandatory snap
useHead(() => ({ htmlAttrs: { class: shownCount.value > PAGE ? 'snap-home snap-home-open' : 'snap-home' } }))

const isEstimateOpen = ref(false)
const estimateLoading = ref(false)
const estimateSuccess = ref(false)

const {
  fieldErrors: estimateFieldErrors,
  formError: estimateFormError,
  clearField: clearEstimateField,
  clearAll: clearEstimateErrors,
  validate: validateEstimate,
  applyServerError: applyEstimateServerError
} = useLeadForm('estimate')

const estimateForm = ref({
  name: '',
  phone: '',
  consent: false
})

const openEstimate = () => {
  estimateSuccess.value = false
  clearEstimateErrors()
  isEstimateOpen.value = true
}

const closeEstimate = () => {
  if (!estimateLoading.value) {
    isEstimateOpen.value = false
  }
}

const submitEstimateRequest = async () => {
  const message = t('estimate.message')
  const valid = validateEstimate({
    name: estimateForm.value.name,
    phone: estimateForm.value.phone,
    message,
    consent: estimateForm.value.consent
  })

  if (!valid) return

  try {
    estimateLoading.value = true

    await $fetch('/api/contact', {
      method: 'POST',
      body: {
        name: estimateForm.value.name,
        phone: estimateForm.value.phone,
        message,
        consent: true
      }
    })

    estimateSuccess.value = true
    clearEstimateErrors()
    estimateForm.value = {
      name: '',
      phone: '',
      consent: false
    }
  } catch (error) {
    console.error(error)
    applyEstimateServerError(error)
  } finally {
    estimateLoading.value = false
  }
}

const closeOnEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    closeEstimate()
  }
}

onMounted(() => {
  document.addEventListener('keydown', closeOnEscape)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', closeOnEscape)
})
</script>

<template>
  <div>
    <!-- BLOCK 1 — HERO -->
    <div
      id="hero"
      class="snap-block snap-block--hero"
    >
      <HeroSlider
        :projects="projects"
        :slides="heroSlides"
        @estimate="openEstimate"
      />
    </div>

    <!-- 01 — SELECTED WORK -->
    <section
      v-if="featured.length"
      id="projects"
      class="snap-block snap-block--center snap-projects"
      aria-labelledby="selected-title"
    >
     <div class="shell snap-inner">
      <div
        v-reveal
        class="section-index mb-6 xl:mb-5"
      >
        <span>{{ t('home.selected') }}</span>
        <span class="section-index__rule" />
      </div>

      <div
        v-reveal="{ stagger: true }"
        class="mb-10 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start xl:mb-7"
      >
        <h2
          id="selected-title"
          class="heading-1 snap-title text-ivory"
          data-reveal
        >
          {{ t('ui.selectedTitle') }}
        </h2>

        <div
          class="flex flex-col items-start gap-4 pt-1 lg:pt-2"
          data-reveal
        >
          <p class="max-w-md text-lead text-ivory-muted">
            {{ t('ui.selectedText') }}
          </p>

          <NuxtLink
            to="/projects"
            class="group inline-flex items-center gap-3 text-caption font-semibold uppercase tracking-[0.18em] text-brass-light"
          >
            <span class="link-underline">{{ t('home.viewAll').replace('->', '').trim() }}</span>
            <span
              class="rtl-mirror inline-block transition-transform duration-500 group-hover:translate-x-1"
              aria-hidden="true"
            >→</span>
          </NuxtLink>
        </div>
      </div>

      <div
        v-reveal="{ stagger: true, y: 36 }"
        class="grid gap-x-8 gap-y-10 md:grid-cols-2 xl:grid-cols-3 xl:gap-y-0"
      >
        <div
          v-for="(project, index) in featured"
          :key="project.id"
          data-reveal
        >
          <ProjectCard
            :project="project"
            :index="index"
          />
        </div>
      </div>

      <TransitionGroup
        v-if="moreProjects.length"
        tag="div"
        ref="moreGrid"
        name="cards-rise"
        class="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-2 xl:mt-12 xl:grid-cols-3 xl:gap-y-12"
      >
        <div
          v-for="(project, index) in moreProjects"
          :key="project.id"
          :style="{ '--d': `${(index % PAGE) * 110}ms` }"
        >
          <ProjectCard
            :project="project"
            :index="index + PAGE"
          />
        </div>
      </TransitionGroup>

      <div
        v-if="hasMore"
        class="mt-10 flex justify-center xl:mt-8"
      >
        <button
          type="button"
          class="btn-ghost group"
          @click="showMore"
        >
          {{ t('home.showMore') }}
          <span
            class="inline-block transition-transform duration-500 group-hover:translate-y-0.5"
            aria-hidden="true"
          >↓</span>
        </button>
      </div>
     </div>
    </section>

    <!-- BLOCK 3 — APPROACH (steps) + «Обсудим» CTA, one screen -->
    <section
      id="approach"
      class="snap-block snap-block--center"
      aria-labelledby="approach-title"
    >
      <div class="shell snap-inner">
        <div
          v-reveal
          class="section-index mb-6 xl:mb-4"
        >
          <span>{{ t('ui.approachEyebrow') }}</span>
          <span class="section-index__rule" />
        </div>

        <h2
          id="approach-title"
          v-reveal
          class="heading-1 snap-title mb-8 max-w-3xl text-ivory xl:mb-6"
        >
          {{ t('ui.approachTitle') }}
        </h2>

        <ol
          v-reveal="{ stagger: true }"
          class="grid border-t border-[var(--border-color)] sm:grid-cols-2 xl:grid-cols-4"
        >
          <li
            v-for="step in steps"
            :key="step.n"
            data-reveal
            class="step group relative border-b border-[var(--border-color)] py-6 sm:pe-8 xl:border-b-0 xl:border-e xl:px-8 xl:py-5 xl:first:ps-0 xl:last:border-e-0"
          >
            <h3 class="font-display text-h4 text-ivory">
              {{ step.title }}
            </h3>
            <p class="mt-3 max-w-xs text-body text-ivory-muted xl:mt-2">
              {{ step.text }}
            </p>
          </li>
        </ol>

        <!-- «Обсудим» CTA -->
        <div
          v-reveal
          class="cta-band relative mt-8 overflow-hidden border border-[var(--border-color)] bg-ink-800 px-6 py-10 sm:px-12 lg:px-16 xl:mt-6 xl:py-8"
        >
          <div
            class="pointer-events-none absolute -end-32 -top-32 h-96 w-96 rounded-full bg-brass/20 blur-[120px]"
            aria-hidden="true"
          />
          <div
            class="pointer-events-none absolute -bottom-40 start-1/3 h-80 w-80 rounded-full bg-clay/15 blur-[120px]"
            aria-hidden="true"
          />

          <div class="relative grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_auto] lg:items-center">
            <div>
              <p class="eyebrow eyebrow--line mb-4">
                {{ t('ui.ctaEyebrow') }}
              </p>
              <h2 class="heading-2 max-w-3xl text-ivory">
                {{ t('ui.ctaTitle') }}
              </h2>
              <p class="mt-4 max-w-xl text-body text-ivory-muted">
                {{ t('ui.ctaText') }}
              </p>
            </div>

            <div class="flex flex-wrap gap-3">
              <button
                type="button"
                class="btn-primary"
                @click="openEstimate"
              >
                {{ t('home.estimateCta') }}
                <span
                  class="btn-arrow"
                  aria-hidden="true"
                >→</span>
              </button>
              <NuxtLink
                to="/contact"
                class="btn-ghost"
              >
                {{ t('nav.contact') }}
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </section>

    <Teleport to="body">
      <Transition name="estimate-modal">
        <div
          v-if="isEstimateOpen"
          class="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-4 py-8 backdrop-blur-md"
          @click.self="closeEstimate"
        >
          <Transition
            name="estimate-swap"
            mode="out-in"
          >
            <div
              v-if="!estimateSuccess"
              key="form"
              class="estimate-panel relative w-full max-w-xl overflow-hidden border border-[var(--border-color)] bg-ink-800 p-6 shadow-2xl sm:p-10"
              role="dialog"
              aria-modal="true"
              aria-labelledby="estimate-title"
            >
              <div class="mb-8 flex items-start justify-between gap-6">
                <div>
                  <p class="eyebrow eyebrow--line mb-4">
                    {{ t('estimate.eyebrow') }}
                  </p>

                  <h2
                    id="estimate-title"
                    class="heading-3 text-ivory"
                  >
                    {{ t('estimate.title') }}
                  </h2>

                  <p class="mt-4 max-w-md text-body text-ivory-muted">
                    {{ t('estimate.subtitle') }}
                  </p>
                </div>

                <button
                  type="button"
                  class="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[var(--border-strong)] text-lg text-ivory-muted transition hover:rotate-90 hover:border-brass hover:text-brass-light"
                  :aria-label="t('estimate.close')"
                  @click="closeEstimate"
                >
                  &times;
                </button>
              </div>

              <form
                class="space-y-6"
                novalidate
                @submit.prevent="submitEstimateRequest"
              >
                <div>
                  <label
                    class="field"
                    :class="{ 'field--error': estimateFieldErrors.name }"
                  >
                    <input
                      id="estimate-name"
                      v-model="estimateForm.name"
                      type="text"
                      autocomplete="name"
                      placeholder=" "
                      class="field__input"
                      :aria-invalid="estimateFieldErrors.name ? 'true' : undefined"
                      :aria-describedby="estimateFieldErrors.name ? 'estimate-name-error' : undefined"
                      @input="clearEstimateField('name')"
                    >
                    <span class="field__label">{{ t('estimate.nameLabel') }}</span>
                    <span class="field__bar" />
                  </label>
                  <p
                    v-if="estimateFieldErrors.name"
                    id="estimate-name-error"
                    class="field__error mt-2.5"
                    role="alert"
                  >
                    {{ estimateFieldErrors.name }}
                  </p>
                </div>

                <div>
                  <label
                    class="field"
                    :class="{ 'field--error': estimateFieldErrors.phone }"
                  >
                    <input
                      id="estimate-phone"
                      v-model="estimateForm.phone"
                      type="tel"
                      inputmode="tel"
                      autocomplete="tel"
                      placeholder=" "
                      class="field__input"
                      :aria-invalid="estimateFieldErrors.phone ? 'true' : undefined"
                      :aria-describedby="estimateFieldErrors.phone ? 'estimate-phone-error' : undefined"
                      @input="clearEstimateField('phone')"
                    >
                    <span class="field__label">{{ t('estimate.phoneLabel') }}</span>
                    <span class="field__bar" />
                  </label>
                  <p
                    v-if="estimateFieldErrors.phone"
                    id="estimate-phone-error"
                    class="field__error mt-2.5"
                    role="alert"
                  >
                    {{ estimateFieldErrors.phone }}
                  </p>
                </div>

                <div>
                  <ConsentCheckbox
                    v-model="estimateForm.consent"
                    :invalid="!!estimateFieldErrors.consent"
                    error-id="estimate-consent-error"
                    @update:model-value="clearEstimateField('consent')"
                  />
                  <p
                    v-if="estimateFieldErrors.consent"
                    id="estimate-consent-error"
                    class="field__error mt-2.5"
                    role="alert"
                  >
                    {{ estimateFieldErrors.consent }}
                  </p>
                </div>

                <button
                  type="submit"
                  :disabled="estimateLoading"
                  class="btn-primary w-full"
                >
                  {{ estimateLoading ? t('estimate.sending') : t('estimate.submit') }}
                </button>

                <p
                  v-if="estimateFormError"
                  class="field__error"
                  role="alert"
                >
                  {{ estimateFormError }}
                </p>
              </form>
            </div>

            <LeadSuccessPanel
              v-else
              key="success"
              @close="closeEstimate"
            />
          </Transition>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.cards-rise-enter-active {
  transition: opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1), transform 0.9s cubic-bezier(0.16, 1, 0.3, 1);
  transition-delay: var(--d, 0ms);
}
.cards-rise-enter-from {
  opacity: 0;
  transform: translateY(48px);
}
@media (prefers-reduced-motion: reduce) {
  .cards-rise-enter-active { transition: none; }
}
.estimate-modal-enter-active,
.estimate-modal-leave-active {
  transition: opacity 0.35s var(--ease-out-expo);
}

.estimate-modal-enter-active .estimate-panel,
.estimate-modal-leave-active .estimate-panel,
.estimate-modal-enter-active :deep(.lead-success),
.estimate-modal-leave-active :deep(.lead-success) {
  transition: transform 0.5s var(--ease-out-expo), opacity 0.35s ease;
}

.estimate-modal-enter-from,
.estimate-modal-leave-to {
  opacity: 0;
}

.estimate-modal-enter-from .estimate-panel,
.estimate-modal-leave-to .estimate-panel,
.estimate-modal-enter-from :deep(.lead-success),
.estimate-modal-leave-to :deep(.lead-success) {
  transform: translateY(24px) scale(0.98);
  opacity: 0;
}

.estimate-swap-enter-active,
.estimate-swap-leave-active {
  transition: opacity 0.28s var(--ease-out-expo), transform 0.4s var(--ease-out-expo);
}

.estimate-swap-enter-from {
  opacity: 0;
  transform: translateY(16px);
}

.estimate-swap-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (prefers-reduced-motion: reduce) {
  .estimate-modal-enter-active,
  .estimate-modal-leave-active,
  .estimate-modal-enter-active .estimate-panel,
  .estimate-modal-leave-active .estimate-panel,
  .estimate-modal-enter-active :deep(.lead-success),
  .estimate-modal-leave-active :deep(.lead-success),
  .estimate-swap-enter-active,
  .estimate-swap-leave-active {
    transition: none;
  }

  .estimate-modal-enter-from .estimate-panel,
  .estimate-modal-leave-to .estimate-panel,
  .estimate-modal-enter-from :deep(.lead-success),
  .estimate-modal-leave-to :deep(.lead-success),
  .estimate-swap-enter-from,
  .estimate-swap-leave-to {
    transform: none;
  }
}
</style>
