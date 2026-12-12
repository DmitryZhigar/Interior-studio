<script setup lang="ts">
const { t, phoneNumber, phoneHref } = useLocale()

const contactEmail = 'sgrigorev353@gmail.com'

const form = ref({
  name: '',
  email: '',
  message: '',
  consent: false
})

const loading = ref(false)
const success = ref(false)

const {
  fieldErrors,
  formError,
  clearField,
  clearAll,
  validate,
  applyServerError
} = useLeadForm('contact')

const sendRequest = async () => {
  success.value = false

  const valid = validate({
    name: form.value.name,
    email: form.value.email,
    message: form.value.message,
    consent: form.value.consent
  })

  if (!valid) return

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
    clearAll()

    form.value = {
      name: '',
      email: '',
      message: '',
      consent: false
    }
  } catch (error) {
    console.error(error)
    applyServerError(error)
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
            novalidate
            @submit.prevent="sendRequest"
          >
            <div>
              <label
                class="field"
                :class="{ 'field--error': fieldErrors.name }"
              >
                <input
                  id="contact-name"
                  v-model="form.name"
                  type="text"
                  autocomplete="name"
                  placeholder=" "
                  class="field__input"
                  :aria-invalid="fieldErrors.name ? 'true' : undefined"
                  :aria-describedby="fieldErrors.name ? 'contact-name-error' : undefined"
                  @input="clearField('name')"
                >
                <span class="field__label">{{ t('contact.namePlaceholder') }}</span>
                <span class="field__bar" />
              </label>
              <p
                v-if="fieldErrors.name"
                id="contact-name-error"
                class="field__error mt-2.5"
                role="alert"
              >
                {{ fieldErrors.name }}
              </p>
            </div>

            <div>
              <label
                class="field"
                :class="{ 'field--error': fieldErrors.email }"
              >
                <input
                  id="contact-email"
                  v-model="form.email"
                  type="email"
                  autocomplete="email"
                  placeholder=" "
                  class="field__input"
                  :aria-invalid="fieldErrors.email ? 'true' : undefined"
                  :aria-describedby="fieldErrors.email ? 'contact-email-error' : undefined"
                  @input="clearField('email')"
                >
                <span class="field__label">{{ t('contact.emailPlaceholder') }}</span>
                <span class="field__bar" />
              </label>
              <p
                v-if="fieldErrors.email"
                id="contact-email-error"
                class="field__error mt-2.5"
                role="alert"
              >
                {{ fieldErrors.email }}
              </p>
            </div>

            <div>
              <label
                class="field"
                :class="{ 'field--error': fieldErrors.message }"
              >
                <textarea
                  id="contact-message"
                  v-model="form.message"
                  rows="3"
                  placeholder=" "
                  class="field__input resize-none"
                  :aria-invalid="fieldErrors.message ? 'true' : undefined"
                  :aria-describedby="fieldErrors.message ? 'contact-message-error' : undefined"
                  @input="clearField('message')"
                />
                <span class="field__label">{{ t('contact.messagePlaceholder') }}</span>
                <span class="field__bar" />
              </label>
              <p
                v-if="fieldErrors.message"
                id="contact-message-error"
                class="field__error mt-2.5"
                role="alert"
              >
                {{ fieldErrors.message }}
              </p>
            </div>

            <div>
              <ConsentCheckbox
                v-model="form.consent"
                :invalid="!!fieldErrors.consent"
                error-id="contact-consent-error"
                @update:model-value="clearField('consent')"
              />
              <p
                v-if="fieldErrors.consent"
                id="contact-consent-error"
                class="field__error mt-2.5"
                role="alert"
              >
                {{ fieldErrors.consent }}
              </p>
            </div>

            <div class="pt-2">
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
                v-if="formError"
                class="field__error mt-4"
                role="alert"
              >
                {{ formError }}
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>

    <LeadSuccessModal
      :open="success"
      @close="success = false"
    />
  </section>
</template>

<style scoped>
.contact-screen { min-height: 100svh; }
.contact-title { font-size: clamp(2.5rem, 1.2rem + 3vw, 4.75rem); line-height: 0.98; letter-spacing: -0.015em; }
.contact-list > div { padding-block: clamp(0.75rem, 2.2vh, 1.5rem); }
/* contact values: site sans stack, lining numerals, medium weight */
.contact-value {
  font-family: var(--font-sans);
  font-size: clamp(1.05rem, 0.9rem + 0.45vw, 1.35rem);
  font-weight: 500;
  font-variant-numeric: lining-nums tabular-nums;
  letter-spacing: 0.01em;
  color: var(--color-ivory, #EDE6DB);
}
.contact-value.group:hover { color: #DCC3A1; }
</style>
