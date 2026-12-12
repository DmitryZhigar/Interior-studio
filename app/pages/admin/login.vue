<script setup lang="ts">
definePageMeta({ pageTransition: false })

const { t } = useLocale()
const { refresh: refreshSession } = useAdminSession()

useHead(() => ({ title: t('meta.login') }))

const form = ref({
  login: '',
  password: ''
})

const error = ref(false)

const signIn = async () => {

  try {

    error.value = false

    await $fetch('/api/login', {
      method: 'POST',
      body: form.value
    })

    await refreshSession()
    await navigateTo('/admin/')

  } catch {

    error.value = true

  }

}
</script>

<!-- Admin sign-in, styled like the site (same card as the contacts «Заявка» form).
     Keep a single root node: Nuxt page transitions need it. -->
<template>
  <section class="flex min-h-[100svh] items-center justify-center px-gutter pb-8 pt-[calc(var(--header-h)+2rem)]">
    <div class="relative w-full max-w-md overflow-hidden border border-[var(--border-color)] bg-ink-800 p-8 sm:p-12">
      <div
        class="card-glow"
        aria-hidden="true"
      />

      <div class="relative">
        <p dir="ltr" class="mb-10 flex items-baseline gap-2 rtl:justify-end font-display text-h4 font-medium tracking-[0.12em] text-ivory">
          INTERIOR
          <span
            class="h-1.5 w-1.5 rounded-full bg-brass"
            aria-hidden="true"
          />
        </p>

        <p class="eyebrow eyebrow--line mb-4">
          {{ t('admin.login.eyebrow') }}
        </p>
        <h1 class="heading-3 mb-8 text-ivory">
          {{ t('admin.login.title') }}
        </h1>

        <form
          class="space-y-6"
          @submit.prevent="signIn"
        >
          <label class="field">
            <input
              v-model="form.login"
              type="text"
              autocomplete="username"
              placeholder=" "
              class="field__input"
            >
            <span class="field__label">{{ t('admin.login.login') }}</span>
            <span class="field__bar" />
          </label>

          <label class="field">
            <input
              v-model="form.password"
              type="password"
              autocomplete="current-password"
              placeholder=" "
              class="field__input"
            >
            <span class="field__label">{{ t('admin.login.password') }}</span>
            <span class="field__bar" />
          </label>

          <p
            v-if="error"
            class="text-caption text-red-400"
            role="alert"
          >
            {{ t('admin.login.invalid') }}
          </p>

          <div class="pt-4">
            <button
              type="submit"
              class="btn-primary w-full justify-center"
            >
              {{ t('admin.login.submit') }}
              <span
                class="btn-arrow"
                aria-hidden="true"
              >→</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>
