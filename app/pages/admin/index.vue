<script setup lang="ts">
const { t } = useLocale()
definePageMeta({
  middleware: 'admin',
  pageTransition: false
})
</script>
<template>
  <section class="admin-shell">
    <div class="admin-stagger">
      <p class="eyebrow eyebrow--line mb-5" style="--i: 0">
        {{ t('admin.eyebrow') }}
      </p>
      <h1 class="heading-2 mb-12 text-ivory" style="--i: 1">
        {{ t('admin.dashboard') }}
      </h1>

      <div class="grid grid-cols-1 gap-6 md:grid-cols-2" style="--i: 2">
        <NuxtLink
          to="/admin/projects"
          class="admin-card admin-card--link group block p-8 sm:p-10"
        >
          <p class="eyebrow mb-6">
            {{ t('admin.portfolio') }}
          </p>
          <h2 class="heading-3 text-ivory transition-colors duration-500 group-hover:text-brass-light">
            {{ t('admin.projects') }}
          </h2>
          <p class="mt-3 text-body text-ivory-muted">
            {{ t('admin.projectsText') }}
          </p>
          <span class="mt-8 inline-flex items-center gap-3 text-caption font-semibold uppercase tracking-[0.18em] text-brass-light">
            {{ t('admin.open') }}
            <span class="rtl-mirror inline-block transition-transform duration-500 ease-out-expo group-hover:translate-x-1" aria-hidden="true">→</span>
          </span>
        </NuxtLink>

        <NuxtLink
          to="/admin/categories"
          class="admin-card admin-card--link group block p-8 sm:p-10"
        >
          <p class="eyebrow mb-6">
            {{ t('admin.structure') }}
          </p>
          <h2 class="heading-3 text-ivory transition-colors duration-500 group-hover:text-brass-light">
            {{ t('admin.categories') }}
          </h2>
          <p class="mt-3 text-body text-ivory-muted">
            {{ t('admin.categoriesText') }}
          </p>
          <span class="mt-8 inline-flex items-center gap-3 text-caption font-semibold uppercase tracking-[0.18em] text-brass-light">
            {{ t('admin.open') }}
            <span class="rtl-mirror inline-block transition-transform duration-500 ease-out-expo group-hover:translate-x-1" aria-hidden="true">→</span>
          </span>
        </NuxtLink>
        <NuxtLink
          to="/admin/slider"
          class="admin-card admin-card--link group block p-8 sm:p-10"
        >
          <p class="eyebrow mb-6">
            {{ t('admin.slider.nav') }}
          </p>
          <h2 class="heading-3 text-ivory transition-colors duration-500 group-hover:text-brass-light">
            {{ t('admin.slider.title') }}
          </h2>
          <p class="mt-3 text-body text-ivory-muted">
            {{ t('admin.slider.text') }}
          </p>
          <span class="mt-8 inline-flex items-center gap-3 text-caption font-semibold uppercase tracking-[0.18em] text-brass-light">
            {{ t('admin.open') }}
            <span class="rtl-mirror inline-block transition-transform duration-500 ease-out-expo group-hover:translate-x-1" aria-hidden="true">→</span>
          </span>
        </NuxtLink>
        <NuxtLink
          to="/admin/leads"
          class="admin-card admin-card--link group block p-8 sm:p-10"
        >
          <p class="eyebrow mb-6">
            {{ t('admin.leads.eyebrow') }}
          </p>
          <h2 class="heading-3 text-ivory transition-colors duration-500 group-hover:text-brass-light">
            {{ t('admin.leads.title') }}
          </h2>
          <p class="mt-3 text-body text-ivory-muted">
            {{ t('admin.leads.text') }}
          </p>
          <span class="mt-8 inline-flex items-center gap-3 text-caption font-semibold uppercase tracking-[0.18em] text-brass-light">
            {{ t('admin.open') }}
            <span class="rtl-mirror inline-block transition-transform duration-500 ease-out-expo group-hover:translate-x-1" aria-hidden="true">→</span>
          </span>
        </NuxtLink>
        <NuxtLink
          to="/admin/pricing-examples"
          class="admin-card admin-card--link group block p-8 sm:p-10"
        >
          <p class="eyebrow mb-6">
            {{ t('admin.pricingExamples.eyebrow') }}
          </p>
          <h2 class="heading-3 text-ivory transition-colors duration-500 group-hover:text-brass-light">
            {{ t('admin.pricingExamples.title') }}
          </h2>
          <p class="mt-3 text-body text-ivory-muted">
            {{ t('admin.pricingExamples.cardText') }}
          </p>
          <span class="mt-8 inline-flex items-center gap-3 text-caption font-semibold uppercase tracking-[0.18em] text-brass-light">
            {{ t('admin.open') }}
            <span class="rtl-mirror inline-block transition-transform duration-500 ease-out-expo group-hover:translate-x-1" aria-hidden="true">→</span>
          </span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
