<script setup lang="ts">
const { t, phoneNumber, phoneHref } = useLocale()
import { getRequestErrorMessage } from '~/composables/useRequestErrorMessage'

const contactEmail = 'sgrigorev353@gmail.com'

const form = ref({
  name: '',
  email: '',
  message: ''
})

const loading = ref(false)

const success = ref(false)
const errorMessage = ref('')

const sendRequest = async () => {
  errorMessage.value = ''
  success.value = false

  try {

    loading.value = true

    await $fetch('/api/contact', {
      method: 'POST',
      body: form.value
    })

    success.value = true

    form.value = {
      name: '',
      email: '',
      message: ''
    }

  } catch (error) {

    console.error(error)
    errorMessage.value = getRequestErrorMessage(error, 'Failed to send request')

  } finally {

    loading.value = false

  }

}

</script>

<template>
  <div class="shell">
    <!-- HERO -->
    <section class="mb-section">
      <div v-reveal="{ stagger: true }">
        <p
          class="eyebrow eyebrow--line mb-6"
          data-reveal
        >
          {{ t('contact.eyebrow') }}
        </p>

        <h1
          class="heading-display max-w-5xl text-ivory"
          data-reveal
        >
          {{ t('contact.titleLine1') }}
          {{ t('contact.titleLine2') }}
          <span class="accent-italic">{{ t('contact.titleLine3') }}</span>
        </h1>
      </div>
    </section>

    <!-- CONTACT GRID -->
    <section class="grid grid-cols-1 gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-24">
      <!-- INFO -->
      <div>
        <div
          v-reveal
          class="section-index mb-6"
        >
          <span class="section-index__num">01</span>
          <span>{{ t('contact.information') }}</span>
          <span class="section-index__rule" />
        </div>

        <dl
          v-reveal="{ stagger: true }"
          class="divide-y divide-[var(--border-color)]"
        >
          <div
            class="py-7"
            data-reveal
          >
            <dt class="eyebrow mb-3">
              {{ t('contact.email') }}
            </dt>
            <dd>
              <a
                :href="`mailto:${contactEmail}`"
                class="group inline-flex items-center gap-3 font-display text-h3 text-ivory transition-colors hover:text-brass-light"
              >
                <span class="link-underline break-all">{{ contactEmail }}</span>
                <span
                  class="text-brass transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
                  aria-hidden="true"
                >↗</span>
              </a>
            </dd>
          </div>

          <div
            class="py-7"
            data-reveal
          >
            <dt class="eyebrow mb-3">
              {{ t('contact.phone') }}
            </dt>
            <dd>
              <a
                :href="phoneHref"
                class="group inline-flex items-center gap-3 font-display text-h3 text-ivory transition-colors hover:text-brass-light"
              >
                <span class="link-underline">{{ phoneNumber }}</span>
                <span
                  class="text-brass transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
                  aria-hidden="true"
                >↗</span>
              </a>
            </dd>
          </div>

          <div
            class="py-7"
            data-reveal
          >
            <dt class="eyebrow mb-3">
              {{ t('contact.location') }}
            </dt>
            <dd class="font-display text-h3 text-ivory">
              {{ t('contact.locationValue') }}
            </dd>
          </div>
        </dl>
      </div>

      <!-- FORM -->
      <div
        v-reveal="{ delay: 0.1 }"
        class="relative overflow-hidden border border-[var(--border-color)] bg-ink-800 p-7 sm:p-12"
      >
        <div
          class="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brass/15 blur-[100px]"
          aria-hidden="true"
        />

        <div class="relative">
          <p class="eyebrow eyebrow--line mb-4">
            {{ t('ui.formEyebrow') }}
          </p>
          <h2 class="heading-3 mb-10 text-ivory">
            {{ t('ui.formTitle') }}
          </h2>

          <form
            class="space-y-8"
            @submit.prevent="sendRequest"
          >
            <label class="field">
              <input
                v-model="form.name"
                type="text"
                required
                autocomplete="name"
                placeholder=" "
                class="field__input"
              >
              <span class="field__label">{{ t('contact.namePlaceholder') }}</span>
              <span class="field__bar" />
            </label>

            <label class="field">
              <input
                v-model="form.email"
                type="email"
                required
                autocomplete="email"
                placeholder=" "
                class="field__input"
              >
              <span class="field__label">{{ t('contact.emailPlaceholder') }}</span>
              <span class="field__bar" />
            </label>

            <label class="field">
              <textarea
                v-model="form.message"
                rows="5"
                required
                placeholder=" "
                class="field__input resize-none"
              />
              <span class="field__label">{{ t('contact.messagePlaceholder') }}</span>
              <span class="field__bar" />
            </label>

            <div class="flex flex-col gap-5 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                :disabled="loading"
                class="btn-primary w-full sm:w-auto"
              >
                {{ loading ? t('contact.sending') : t('contact.submit') }}
                <span
                  class="btn-arrow"
                  aria-hidden="true"
                >→</span>
              </button>

              <p
                v-if="success"
                class="text-caption text-brass-light"
                role="status"
              >
                {{ t('contact.success') }}
              </p>

              <p
                v-if="errorMessage"
                class="text-caption text-red-400"
                role="alert"
              >
                {{ errorMessage }}
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  </div>
</template>
