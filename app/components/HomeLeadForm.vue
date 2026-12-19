<script setup lang="ts">
const { t } = useLocale()

const form = ref({
  name: '',
  phone: '',
  area: '',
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
} = useLeadForm('home')

const submit = async () => {
  success.value = false

  const valid = validate({
    name: form.value.name,
    phone: form.value.phone,
    area: form.value.area,
    consent: form.value.consent
  })

  if (!valid) return

  try {
    loading.value = true
    await $fetch('/api/contact', {
      method: 'POST',
      body: {
        name: form.value.name,
        phone: form.value.phone,
        area: form.value.area,
        consent: true
      }
    })
    success.value = true
    clearAll()
    form.value = { name: '', phone: '', area: '', consent: false }
  } catch (error) {
    applyServerError(error)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 sm:p-8">
    <h3 class="heading-3 text-ivory">{{ t('home.formTitle') }}</h3>
    <p class="mt-3 text-body text-ivory-muted">{{ t('home.formText') }}</p>

    <form
      class="mt-8 space-y-6"
      novalidate
      @submit.prevent="submit"
    >
      <div>
        <label
          class="field"
          :class="{ 'field--error': fieldErrors.name }"
        >
          <input
            id="home-name"
            v-model="form.name"
            type="text"
            autocomplete="name"
            placeholder=" "
            class="field__input"
            :aria-invalid="fieldErrors.name ? 'true' : undefined"
            :aria-describedby="fieldErrors.name ? 'home-name-error' : undefined"
            @input="clearField('name')"
          >
          <span class="field__label">{{ t('home.formName') }}</span>
          <span class="field__bar" />
        </label>
        <p
          v-if="fieldErrors.name"
          id="home-name-error"
          class="field__error mt-2.5"
          role="alert"
        >
          {{ fieldErrors.name }}
        </p>
      </div>

      <div>
        <label
          class="field"
          :class="{ 'field--error': fieldErrors.phone }"
        >
          <input
            id="home-phone"
            v-model="form.phone"
            type="tel"
            inputmode="tel"
            autocomplete="tel"
            placeholder=" "
            class="field__input"
            :aria-invalid="fieldErrors.phone ? 'true' : undefined"
            :aria-describedby="fieldErrors.phone ? 'home-phone-error' : undefined"
            @input="clearField('phone')"
          >
          <span class="field__label">{{ t('home.formPhone') }}</span>
          <span class="field__bar" />
        </label>
        <p
          v-if="fieldErrors.phone"
          id="home-phone-error"
          class="field__error mt-2.5"
          role="alert"
        >
          {{ fieldErrors.phone }}
        </p>
      </div>

      <div>
        <label
          class="field"
          :class="{ 'field--error': fieldErrors.area }"
        >
          <input
            id="home-area"
            v-model="form.area"
            type="text"
            inputmode="decimal"
            placeholder=" "
            class="field__input"
            :aria-invalid="fieldErrors.area ? 'true' : undefined"
            :aria-describedby="fieldErrors.area ? 'home-area-error' : undefined"
            @input="clearField('area')"
          >
          <span class="field__label">{{ t('home.formArea') }}</span>
          <span class="field__bar" />
        </label>
        <p
          v-if="fieldErrors.area"
          id="home-area-error"
          class="field__error mt-2.5"
          role="alert"
        >
          {{ fieldErrors.area }}
        </p>
      </div>

      <div>
        <ConsentCheckbox
          v-model="form.consent"
          :invalid="!!fieldErrors.consent"
          error-id="home-consent-error"
          @update:model-value="clearField('consent')"
        />
        <p
          v-if="fieldErrors.consent"
          id="home-consent-error"
          class="field__error mt-2.5"
          role="alert"
        >
          {{ fieldErrors.consent }}
        </p>
      </div>

      <button
        type="submit"
        :disabled="loading"
        class="btn-primary w-full"
      >
        {{ loading ? t('contact.sending') : t('home.formSubmit') }}
      </button>

      <p
        v-if="formError"
        class="field__error"
        role="alert"
      >
        {{ formError }}
      </p>
    </form>

    <LeadSuccessModal
      :open="success"
      @close="success = false"
    />
  </div>
</template>
