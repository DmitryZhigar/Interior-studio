<script setup lang="ts">
import { siteContacts } from '~/data/site'

const { t, phoneNumber, phoneHref } = useLocale()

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
    form.value = { name: '', email: '', message: '', consent: false }
  } catch (error) {
    applyServerError(error)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="shell">
    <div class="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-start">
      <div>
        <p class="eyebrow mb-4">{{ t('contact.eyebrow') }}</p>
        <h1 class="heading-1 text-ivory">{{ t('contact.title') }}</h1>
        <p class="mt-5 max-w-md text-body text-ivory-muted">{{ t('home.contactText') }}</p>

        <dl class="mt-10 divide-y divide-[var(--border-color)] border-t border-[var(--border-color)]">
          <div class="py-5">
            <dt class="text-caption uppercase tracking-[0.14em] text-ivory-muted">{{ t('contact.phone') }}</dt>
            <dd class="mt-2">
              <a :href="phoneHref" class="text-lg font-semibold text-ivory hover:text-accent" dir="ltr">{{ phoneNumber }}</a>
            </dd>
          </div>
          <div class="py-5">
            <dt class="text-caption uppercase tracking-[0.14em] text-ivory-muted">{{ t('contact.email') }}</dt>
            <dd class="mt-2">
              <a :href="`mailto:${siteContacts.email}`" class="text-lg font-semibold text-ivory hover:text-accent" dir="ltr">{{ siteContacts.email }}</a>
            </dd>
          </div>
          <div class="py-5">
            <dt class="text-caption uppercase tracking-[0.14em] text-ivory-muted">{{ t('contact.location') }}</dt>
            <dd class="mt-2 text-lg font-semibold text-ivory">{{ t('contact.locationValue') }}</dd>
          </div>
        </dl>

        <SocialLinks class="mt-6" />
      </div>

      <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 sm:p-8">
        <p class="eyebrow mb-4">{{ t('ui.formEyebrow') }}</p>
        <h2 class="heading-3 mb-8 text-ivory">{{ t('ui.formTitle') }}</h2>

        <form
          class="space-y-6"
          novalidate
          @submit.prevent="sendRequest"
        >
          <div>
            <label class="field" :class="{ 'field--error': fieldErrors.name }">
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
            <p v-if="fieldErrors.name" id="contact-name-error" class="field__error mt-2.5" role="alert">
              {{ fieldErrors.name }}
            </p>
          </div>

          <div>
            <label class="field" :class="{ 'field--error': fieldErrors.email }">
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
            <p v-if="fieldErrors.email" id="contact-email-error" class="field__error mt-2.5" role="alert">
              {{ fieldErrors.email }}
            </p>
          </div>

          <div>
            <label class="field" :class="{ 'field--error': fieldErrors.message }">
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
            <p v-if="fieldErrors.message" id="contact-message-error" class="field__error mt-2.5" role="alert">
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
            <p v-if="fieldErrors.consent" id="contact-consent-error" class="field__error mt-2.5" role="alert">
              {{ fieldErrors.consent }}
            </p>
          </div>

          <button type="submit" :disabled="loading" class="btn-primary w-full sm:w-auto">
            {{ loading ? t('contact.sending') : t('contact.submit') }}
          </button>

          <p v-if="formError" class="field__error" role="alert">{{ formError }}</p>
        </form>
      </div>
    </div>

    <LeadSuccessModal :open="success" @close="success = false" />
  </section>
</template>
