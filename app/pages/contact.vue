<script setup lang="ts">
const { t, phoneNumber, phoneHref } = useLocale()
import { getRequestErrorMessage } from '~/composables/useRequestErrorMessage'

const contactEmail = 'sgrigorev353@gmail.com'

const form = ref({
  name: '',
  email: '',
  message: '',
  consent: false
})

const loading = ref(false)

const success = ref(false)
const errorMessage = ref('')

const sendRequest = async () => {
  if (!form.value.consent) {
    return
  }

  errorMessage.value = ''
  success.value = false

  try {

    loading.value = true

    await $fetch('/api/contact', {
      method: 'POST',
      body: {
        name: form.value.name,
        email: form.value.email,
        message: form.value.message,
        consent: true
      }
    })

    success.value = true

    form.value = {
      name: '',
      email: '',
      message: '',
      consent: false
    }

  } catch (error) {

    console.error(error)
    // server messages are English-only; always show the localized text
    console.error(getRequestErrorMessage(error, 'Failed to send request'))
    errorMessage.value = t('contact.error')

  } finally {

    loading.value = false

  }

}

</script>

<!-- One screen: title + contact info on the left, request form card on the right.
     Keep a single root node: Nuxt page transitions need it. -->
<template>
  <section class="contact-screen shell flex flex-col justify-start pb-8 pt-[calc(var(--header-h)+1.5rem)]">
    <div class="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-20">
      <!-- TITLE + INFO -->
      <div>
        <div v-reveal="{ stagger: true }">
          <p
            class="eyebrow eyebrow--line mb-5"
            data-reveal
          >
            {{ t('contact.eyebrow') }}
          </p>

          <h1
            class="contact-title font-display text-ivory"
            data-reveal
          >
            {{ t('contact.titleLine1') }}
            <span class="whitespace-nowrap">{{ t('contact.titleLine2') }}</span> <span class="accent-italic">{{ t('contact.titleLine3') }}</span>
          </h1>
        </div>

        <dl
          v-reveal="{ stagger: true }"
          class="contact-list mt-[clamp(1.5rem,4vh,3rem)] divide-y divide-[var(--border-color)] border-t border-[var(--border-color)]"
        >
          <div data-reveal>
            <dt class="eyebrow mb-2">
              {{ t('contact.email') }}
            </dt>
            <dd>
              <a
                :href="`mailto:${contactEmail}`"
                class="contact-value group inline-flex items-center gap-3 transition-colors hover:text-brass-light"
              >
                <span class="link-underline break-all">{{ contactEmail }}</span>
                <span
                  class="text-brass transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
                  aria-hidden="true"
                >↗</span>
              </a>
            </dd>
          </div>

          <div data-reveal>
            <dt class="eyebrow mb-2">
              {{ t('contact.phone') }}
            </dt>
            <dd>
              <a
                :href="phoneHref"
                class="contact-value group inline-flex items-center gap-3 transition-colors hover:text-brass-light"
              >
                <span class="link-underline">{{ phoneNumber }}</span>
                <span
                  class="text-brass transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
                  aria-hidden="true"
                >↗</span>
              </a>
            </dd>
          </div>

          <div data-reveal>
            <dt class="eyebrow mb-2">
              {{ t('contact.location') }}
            </dt>
            <dd class="contact-value">
              {{ t('contact.locationValue') }}
            </dd>
          </div>
        </dl>
      </div>

      <!-- FORM -->
      <div
        v-reveal="{ delay: 0.1 }"
        class="relative overflow-hidden border border-[var(--border-color)] bg-ink-800 p-7 sm:px-10 sm:py-[clamp(1.75rem,4.5vh,3rem)]"
      >
        <div
          class="card-glow"
          aria-hidden="true"
        />

        <div class="relative">
          <p class="eyebrow eyebrow--line mb-4">
            {{ t('ui.formEyebrow') }}
          </p>
          <h2 class="heading-3 mb-[clamp(0.75rem,2.5vh,2rem)] text-ivory">
            {{ t('ui.formTitle') }}
          </h2>

          <form
            class="space-y-[clamp(0.75rem,2.2vh,1.75rem)]"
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
                rows="3"
                required
                placeholder=" "
                class="field__input resize-none"
              />
              <span class="field__label">{{ t('contact.messagePlaceholder') }}</span>
              <span class="field__bar" />
            </label>

            <ConsentCheckbox v-model="form.consent" />

            <div class="flex flex-col gap-5 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                :disabled="loading || !form.consent"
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
    </div>
  </section>
</template>

<style scoped>
.contact-screen { min-height: 100svh; }
.contact-title { font-size: clamp(2.5rem, 1.2rem + 3vw, 4.75rem); line-height: 0.98; letter-spacing: -0.015em; }
.contact-list > div { padding-block: clamp(0.75rem, 2.2vh, 1.5rem); }
/* contact values: Manrope, lining numerals, medium weight */
.contact-value {
  font-family: Manrope, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  font-size: clamp(1.05rem, 0.9rem + 0.45vw, 1.35rem);
  font-weight: 500;
  font-variant-numeric: lining-nums tabular-nums;
  letter-spacing: 0.01em;
  color: var(--color-ivory, #EDE6DB);
}
.contact-value.group:hover { color: #DCC3A1; }
</style>
